FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir /kopie && chown node:node /kopie
USER node
CMD ["node", "src/index.ts", "serwer"]
