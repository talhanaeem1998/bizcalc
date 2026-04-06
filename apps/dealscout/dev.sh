#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 22.21.1
cd /Users/talhaawan/Desktop/workspace/product-factory/apps/dealscout
exec npx next dev --port 3001
