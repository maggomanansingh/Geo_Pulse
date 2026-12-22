FROM node:22-alpine

WORKDIR /app

COPY lora-backend/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY lora-backend/ .

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["npm", "start"]
