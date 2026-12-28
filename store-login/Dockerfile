FROM mcr.microsoft.com/playwright:v1.49.1-jammy

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js manual.js ./
COPY providers ./providers
COPY public ./public

ENV NODE_ENV=production
CMD ["node", "server.js"]
