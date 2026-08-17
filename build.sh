#!/bin/bash
# Landing Page Builder - Build Script
# Compiles TypeScript for both server and client

set -e

echo "Building server..."
tsc --project tsconfig.server.json

echo "Building client..."
tsc --project tsconfig.client.json

echo "Build complete!"
