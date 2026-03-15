FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY prisma ./prisma
RUN npm run prisma:generate

COPY src ./src
COPY server.js ./

EXPOSE 3000

CMD ["sh", "-c", "npm run prisma:migrate && npm start"]
