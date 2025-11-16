"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { ArrowLeft, Save, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect, Suspense } from "react"
import dynamic from 'next/dynamic'
import { Label } from "@/components/pdf/LabelOverlay"
import { useToast } from "@/hooks/use-toast"
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'

// Dynamically import components with no SSR
const NextPdfViewer = dynamic(
  () => import('@/components/pdf/NextPdfViewer'),
  { 
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center p-10 bg-[#1a1a1a] text-white">
        <p className="text-gray-400">Loading PDF viewer...</p>
      </div>
    )
  }
)

const LabelsPanel = dynamic(
  () => import('@/components/pdf/LabelsPanel'),
  { 
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center p-10 bg-[#1a1a1a] text-white">
        <p className="text-gray-400">Loading labels panel...</p>
      </div>
    )
  }
)

// Create a client component that uses useSearchParams
function EditorContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { toast } = useToast()
  
  // Get document information from URL parameters
  const fileUrl = searchParams.get("fileUrl")
  const fileName = searchParams.get("fileName")
  const documentId = searchParams.get("documentId")
  
  // State for sidebar visibility and labels
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedLabel, setSelectedLabel] = useState<{
    type: string;
    color: string;
    icon: string;
  } | undefined>()
  const [labels, setLabels] = useState<Label[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)

  // Load existing labels when the document is opened
  useEffect(() => {
    const loadLabels = async () => {
      if (!fileUrl) return;

      try {
        const response = await fetch(`/api/b2/get-labels?fileUrl=${encodeURIComponent(fileUrl)}`);

        if (response.ok) {
          const existingLabels = await response.json();
          setLabels(existingLabels);
        }
      } catch (error) {
        console.log('No existing labels found');
      } finally {
        setIsLoading(false);
      }
    };

    loadLabels();
  }, [fileUrl]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedLabel) {
        setSelectedLabel(undefined);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLabel]);
  
  // Handle going back to dashboard
  const handleBackToDashboard = () => {
    router.push("/dashboard")
  }
  
  // Handle document load
  const handleDocumentLoad = () => {
    console.log('PDF document loaded in the editor')
  }
  
  // Handle label selection
  const handleLabelSelect = (label: any) => {
    if (label?.type) {
      setSelectedLabel(label);
    } else {
      setSelectedLabel(undefined);
    }
  }

  // Handle labels change
  const handleLabelsChange = (newLabels: Label[]) => {
    setLabels(newLabels)
  }

  // Handle save
  const handleSave = async () => {
    if (!fileUrl || !documentId) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/b2/save-labels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileUrl,
          labels,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to save labels')
      }

      toast({
        title: "Labels saved successfully",
        description: "Your document labels have been saved.",
      })
    } catch (error) {
      console.error('Error saving labels:', error)
      toast({
        title: "Error saving labels",
        description: "There was a problem saving your document labels. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle download finalized PDF
  const handleDownload = async () => {
    if (!fileUrl || !fileName) return

    setIsDownloading(true)
    try {
      const response = await fetch(fileUrl)
      const pdfBytes = await response.arrayBuffer()
      const pdfDoc = await PDFDocument.load(pdfBytes)
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)

      for (const label of labels) {
        const page = pdfDoc.getPage(label.pageNumber - 1)
        const { width, height } = page.getSize()
        const x = label.x
        const y = height - label.y - label.height

        if ((label.type === 'signature' || label.type === 'initial') && label.text?.startsWith('data:image')) {
          const base64Data = label.text.split(',')[1]
          const imageBytes = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0))
          const pdfImage = await pdfDoc.embedPng(imageBytes)

          page.drawImage(pdfImage, {
            x,
            y,
            width: label.width,
            height: label.height,
          })
        } else if (label.text) {
          page.drawText(label.text, {
            x: x + 5,
            y: y + label.height / 2 - 5,
            size: 12,
            font: helveticaFont,
            color: rgb(0, 0, 0),
          })
        }
      }

      const finalPdfBytes = await pdfDoc.save()
      const blob = new Blob([finalPdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName.replace('.pdf', '-signed.pdf')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "PDF downloaded successfully",
        description: "Your signed document has been downloaded.",
      })
    } catch (error) {
      console.error('Error downloading PDF:', error)
      toast({
        title: "Error downloading PDF",
        description: "There was a problem generating your final PDF. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsDownloading(false)
    }
  }

  // Return the UI
  return (
    <div className="flex flex-col h-screen bg-[#1a1a1a] text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-[#333]">
        <div className="flex items-center space-x-4">
          <Button 
            onClick={handleBackToDashboard}
            variant="ghost" 
            size="icon"
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-lg font-medium truncate max-w-md">
            {fileName || 'Document Editor'}
          </h1>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            variant="outline"
            className="border-gray-700 text-sm"
          >
            {sidebarOpen ? 'Hide Labels' : 'Show Labels'}
          </Button>

          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            variant="outline"
            className="border-gray-700 text-sm"
          >
            {isSaving ? (
              <>Saving...</>
            ) : (
              <>
                <Save size={16} className="mr-2" />
                Save
              </>
            )}
          </Button>

          <Button
            size="sm"
            onClick={handleDownload}
            disabled={isDownloading || labels.length === 0}
            className="bg-[#edb5b5] text-black hover:bg-[#e9a0a0]"
          >
            {isDownloading ? (
              <>Downloading...</>
            ) : (
              <>
                <Download size={16} className="mr-2" />
                Download
              </>
            )}
          </Button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {!fileUrl ? (
          <div className="flex-1 flex items-center justify-center p-10">
            <div className="text-center p-10 max-w-md">
              <p className="text-gray-400 mb-6">
                No PDF file selected. Please select a PDF file from your dashboard.
              </p>
              <Button 
                onClick={handleBackToDashboard}
                className="bg-[#edb5b5] text-black hover:bg-[#e9a0a0]"
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex-1 flex items-center justify-center p-10">
            <p className="text-gray-400">Loading document labels...</p>
          </div>
        ) : (
          <>
            {/* PDF Viewer Container - Scrollable content area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* PDF Viewer - Scrollable */}
              <div className="flex-1 overflow-auto">
                <NextPdfViewer 
                  fileUrl={fileUrl} 
                  onDocumentLoad={handleDocumentLoad}
                  height="100%"
                  className="h-full"
                  selectedLabel={selectedLabel}
                  onLabelsChange={handleLabelsChange}
                  initialLabels={labels}
                />
              </div>
            </div>
            
            {/* Labels Sidebar - Fixed height, non-scrollable container */}
            {sidebarOpen && (
              <div className="w-52 border-l border-[#333] bg-[#1a1a1a] flex-shrink-0 flex flex-col h-full">
                <LabelsPanel onLabelSelect={handleLabelSelect} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

// Export a page component that uses the client component
export default function EditorPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-10 min-h-screen bg-[#1a1a1a] text-white">
        <p className="text-gray-400">Loading editor...</p>
      </div>
    }>
      <EditorContent />
    </Suspense>
  )
} 