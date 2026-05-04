FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app .
RUN mkdir -p uploads
EXPOSE 3001
CMD ["node", "src/index.js"]
