#!/bin/bash

# AWS S3 Deployment Script
# Make sure to install AWS CLI and configure credentials first

# Variables
BUCKET_NAME="nayipehchaan-dapp"
DISTRIBUTION_ID="YOUR_CLOUDFRONT_DISTRIBUTION_ID"

# Build the project
echo "Building the project..."
cd frontend
npm run build

# Upload to S3
echo "Uploading to S3..."
aws s3 sync dist/ s3://$BUCKET_NAME --delete

# Invalidate CloudFront cache
echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

echo "Deployment complete!"
echo "Your app is available at: https://$BUCKET_NAME.s3-website-us-east-1.amazonaws.com"
