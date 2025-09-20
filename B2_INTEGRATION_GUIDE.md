# Backblaze B2 Integration Guide

## Overview

The text-to-image generator now supports Backblaze B2 cloud storage for storing generated images. This integration provides scalable, reliable, and cost-effective storage for AI-generated images.

## Configuration

### Environment Variables

Add the following environment variables to your `.env.local` file:

```bash
# Backblaze B2 Configuration
B2_ENDPOINT=https://s3.us-east-005.backblazeb2.com
B2_REGION=us-east-005
B2_BUCKET=printeregg
B2_BUCKET_ID=7b8297d8647555379c880a14
B2_KEY_ID=005b2784557c8a40000000036
B2_APP_KEY=K005kQ6p48ryVtSF3hIb3woCJ5CbbW8
B2_PUBLIC_URL=https://f005.backblazeb2.com/file/printeregg

# Enable B2 storage (set to 'false' to use local storage)
USE_B2_STORAGE=true
```

### B2 Credentials

- **B2_ENDPOINT**: Your B2 S3-compatible endpoint URL
- **B2_REGION**: Your B2 region identifier
- **B2_BUCKET**: Your B2 bucket name
- **B2_KEY_ID**: Your B2 application key ID
- **B2_APP_KEY**: Your B2 application key
- **B2_PUBLIC_URL**: Public URL for accessing files
- **USE_B2_STORAGE**: Toggle between B2 and local storage

## Architecture

### Storage Layer

The integration uses a hybrid approach with automatic fallback:

```typescript
// lib/imageStorage.ts
const USE_B2_STORAGE = process.env.USE_B2_STORAGE !== 'false'

if (USE_B2_STORAGE) {
  // Upload to Backblaze B2
  const uploadResult = await uploadToB2(buffer, key, contentType)
} else {
  // Fallback to local storage
  fs.writeFileSync(filepath, buffer)
}
```

### File Organization

Generated images are organized in B2 with the following structure:

```
generated-images/
├── {userId}/
│   ├── {timestamp}_{sanitized-prompt}.png
│   └── ...
└── ...
```

## Key Features

### 1. **Automatic Upload**
- Images are automatically uploaded to B2 after generation
- Public URLs are generated for immediate access
- Metadata is stored in the database with B2 URLs

### 2. **Fallback Support**
- Local storage remains available as fallback
- Environment variable `USE_B2_STORAGE=false` disables B2
- Seamless switching between storage methods

### 3. **File Management**
- Automatic file deletion from B2 when images are removed
- File existence checking for validation
- Efficient buffer-based operations

### 4. **Performance Optimization**
- Direct buffer uploads (no temporary files)
- Parallel processing support
- CDN-ready public URLs

## API Integration

### Image Generation Flow

1. **Generate Image** → DreamFast pipeline creates image
2. **Upload to B2** → Image buffer uploaded to B2
3. **Store Metadata** → Database record with B2 URL
4. **Return URL** → Frontend receives public B2 URL

### Database Schema

The `generated_images` table stores B2 URLs:

```sql
CREATE TABLE generated_images (
  id TEXT PRIMARY KEY,
  prompt TEXT NOT NULL,
  imagePath TEXT NOT NULL, -- B2 public URL
  filename TEXT NOT NULL,  -- B2 key for operations
  userId TEXT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  -- ... other fields
);
```

## Testing

### Run B2 Integration Tests

```bash
# Set up environment variables first
npx tsx scripts/test-b2-integration.ts
```

The test script verifies:
- ✅ Key generation
- ✅ File upload to B2
- ✅ File existence checking
- ✅ File download from B2
- ✅ Buffer comparison
- ✅ File deletion from B2
- ✅ Deletion verification

### Manual Testing

1. **Generate an image** using the text-to-image generator
2. **Check console logs** for B2 upload confirmations
3. **Verify B2 URLs** in the database
4. **Test image access** through public URLs

## Error Handling

### Common Issues

1. **Authentication Errors**
   - Verify B2_KEY_ID and B2_APP_KEY
   - Check key permissions in B2 console

2. **Network Errors**
   - Verify B2_ENDPOINT and B2_REGION
   - Check network connectivity

3. **Bucket Access**
   - Ensure bucket exists and is accessible
   - Verify bucket permissions

### Fallback Behavior

If B2 upload fails, the system will:
1. Log the error with details
2. Continue with local storage if possible
3. Return appropriate error responses

## Performance Considerations

### Upload Performance
- **Buffer Size**: Images typically 300-400KB
- **Upload Time**: ~1-2 seconds per image
- **Concurrent Uploads**: Supported via queue system

### Storage Costs
- **B2 Pricing**: $0.005/GB/month storage
- **Download Costs**: $0.01/GB for downloads
- **API Calls**: Minimal cost for operations

### CDN Integration
- Public URLs are CDN-ready
- Consider B2's CDN features for global distribution
- Cache headers are set for optimal performance

## Security

### Access Control
- Application keys have limited permissions
- Bucket access is restricted to specific operations
- Public URLs are generated with appropriate headers

### Data Protection
- Images are stored with appropriate content types
- Cache control headers prevent unauthorized caching
- Automatic cleanup of deleted images

## Monitoring

### Logging
- Upload success/failure logs
- Performance metrics
- Error details for debugging

### Metrics to Monitor
- Upload success rate
- Average upload time
- Storage usage
- Download frequency

## Migration

### From Local to B2

1. **Enable B2 storage**: Set `USE_B2_STORAGE=true`
2. **Test with new images**: Verify B2 uploads work
3. **Migrate existing images** (optional script needed)
4. **Update frontend URLs** if needed

### From B2 to Local

1. **Disable B2 storage**: Set `USE_B2_STORAGE=false`
2. **New images use local storage**
3. **Existing B2 images remain accessible**

## Troubleshooting

### Debug Mode

Enable detailed logging by checking console output:

```bash
# Look for these log patterns:
✅ Successfully uploaded to B2: {url}
❌ Error uploading to B2: {error}
📤 Uploading test image to B2...
```

### Common Commands

```bash
# Test B2 connection
npx tsx scripts/test-b2-integration.ts

# Check environment variables
echo $B2_ENDPOINT
echo $B2_BUCKET

# Verify B2 credentials in B2 console
```

## Future Enhancements

### Planned Features
- **Batch uploads** for multiple images
- **Image optimization** before upload
- **Automatic cleanup** of old images
- **Usage analytics** and reporting
- **Multi-bucket support** for different image types

### Integration Opportunities
- **CDN integration** for global distribution
- **Image processing** pipeline integration
- **Backup strategies** for redundancy
- **Cost optimization** features

## Support

For issues with B2 integration:
1. Check the test script output
2. Verify environment variables
3. Review B2 console for errors
4. Check application logs for details

The integration is designed to be robust and provide clear error messages for troubleshooting.
