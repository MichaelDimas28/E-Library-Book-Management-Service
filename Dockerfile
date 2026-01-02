FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json .

# Install dependencies
RUN npm install

# Copy application files - public folder terakhir untuk force refresh
COPY dummy_books.json .
COPY server.js .
COPY public/ ./public/

EXPOSE 9001

CMD ["node", "server.js"]
