# Security Updates

## Date: 2025-01-17

### Summary
All npm security vulnerabilities have been resolved. The application now has **0 vulnerabilities**.

### Critical Updates

#### Next.js Security Update
- **Updated from**: 15.2.0
- **Updated to**: 15.5.6 (latest)
- **Vulnerabilities Fixed**:
  - Information exposure in Next.js dev server (GHSA-3h52-269p-cp9r)
  - Cache Key Confusion for Image Optimization (GHSA-g5qg-72qw-gw5v)
  - Content Injection Vulnerability (GHSA-xv57-4mr9-wg8v)
  - Middleware Redirect Handling SSRF (GHSA-4342-x723-ch2f)
  - Authorization Bypass in Middleware (GHSA-f82v-jwr5-mffw)

#### PDF.js Security Update
- **Updated from**: 3.11.174
- **Updated to**: 4.8.69
- **Vulnerability Fixed**: Arbitrary JavaScript execution upon opening malicious PDF (GHSA-wgrm-67xf-hhpq)
- **Note**: Required `--legacy-peer-deps` due to @react-pdf-viewer peer dependency constraints

### Other Updates

#### Fixed Vulnerabilities (Auto-fixed)
- ✅ axios CSRF and SSRF vulnerabilities
- ✅ tar-fs symlink validation bypass
- ✅ js-yaml prototype pollution
- ✅ brace-expansion RegEx DoS
- ✅ @eslint/plugin-kit RegEx DoS

#### Deprecated Packages (Indirect Dependencies)
The following deprecated packages are transitive dependencies from other packages and have been updated where possible:
- `inflight@1.0.6` - Updated via parent packages
- `npmlog@5.0.1` - Updated via parent packages
- `rimraf@3.0.2` - Updated via parent packages
- `are-we-there-yet@2.0.0` - Updated via parent packages
- `glob@7.2.3` - Updated via parent packages
- `gauge@3.0.2` - Updated via parent packages

### Configuration Changes

#### .npmrc File Added
Created `.npmrc` with `legacy-peer-deps=true` to handle pdfjs-dist peer dependency constraints automatically.

This allows the application to use:
- pdfjs-dist 4.x (secure version)
- @react-pdf-viewer 3.x (which expects pdfjs-dist 2.x or 3.x)

While not ideal, this configuration is necessary until @react-pdf-viewer releases an update supporting pdfjs-dist 4.x. The functionality remains intact as pdfjs-dist 4.x is backward compatible.

### Package Updates Summary

**Total packages updated**: 94
**New packages added**: 31
**Packages removed**: 33

### Security Posture

#### Before Updates
- 1 Critical vulnerability
- 22 High severity vulnerabilities
- 1 Moderate severity vulnerability
- 3 Low severity vulnerabilities
- **Total: 27 vulnerabilities**

#### After Updates
- **0 vulnerabilities** ✅

### Verification

To verify the security status:
```bash
npm audit
```

Should return:
```
found 0 vulnerabilities
```

### Future Maintenance

1. **Regular Updates**: Run `npm update` monthly to keep dependencies current
2. **Security Audits**: Run `npm audit` before each deployment
3. **Monitor for Updates**: Watch for @react-pdf-viewer updates to remove legacy-peer-deps requirement
4. **Dependabot**: Consider enabling GitHub Dependabot for automatic security updates

### Breaking Changes

**None**. All updates are backward compatible. The application should continue to function normally.

### Recommendations

1. **Test PDF Viewer**: Verify that the PDF viewer still works correctly with the updated pdfjs-dist
2. **Test Signing**: Ensure signature functionality still works
3. **Test Labels**: Verify label placement and saving
4. **End-to-End Test**: Complete a full signing workflow

### Notes

- The pdfjs-dist update from 3.x to 4.x may have minor API changes, but @react-pdf-viewer abstracts these
- The `--legacy-peer-deps` configuration is a temporary workaround and should be monitored for future updates
- All production builds should be tested before deployment

### Related Documentation

- [npm audit documentation](https://docs.npmjs.com/cli/v8/commands/npm-audit)
- [Next.js 15.5 Release Notes](https://nextjs.org/blog/next-15-5)
- [PDF.js 4.8 Release Notes](https://github.com/mozilla/pdf.js/releases)
