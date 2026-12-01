FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    ffmpeg \
    ca-certificates && \
    pip3 install --no-cache-dir --break-system-packages yt-dlp && \
    yt-dlp --version && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build && npx esbuild server.ts --bundle --platform=node --format=esm --packages=external --outfile=server.mjs

ENV NODE_ENV=production
EXPOSE 10000

CMD ["node", "server.mjs"]
