#!/bin/bash

# API Testing Script for Asset Registry
# This script demonstrates all API endpoints

BASE_URL="http://localhost:3000/api"

echo "🧪 Testing Asset Registry API"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
curl -s "${BASE_URL}/health" | jq '.'
echo ""
echo ""

# Test 2: Get All Assets
echo -e "${BLUE}Test 2: Get All Assets${NC}"
curl -s "${BASE_URL}/assets" | jq '.'
echo ""
echo ""

# Test 3: Get Transfers for Asset #1
echo -e "${BLUE}Test 3: Get Transfers for Asset #1${NC}"
curl -s "${BASE_URL}/assets/1/transfers" | jq '.'
echo ""
echo ""

# Test 4: Search by Asset ID
echo -e "${BLUE}Test 4: Search by Asset ID${NC}"
curl -s "${BASE_URL}/search/asset/1" | jq '.'
echo ""
echo ""

# Test 5: Get Analytics
echo -e "${BLUE}Test 5: Get Analytics${NC}"
curl -s "${BASE_URL}/analytics" | jq '.'
echo ""
echo ""

# Test 6: Manual Sync
echo -e "${BLUE}Test 6: Trigger Manual Sync${NC}"
curl -s -X POST "${BASE_URL}/sync" \
  -H "Content-Type: application/json" \
  -d '{"blocks": 100}' | jq '.'
echo ""
echo ""

echo -e "${GREEN}✅ All API tests completed!${NC}"
