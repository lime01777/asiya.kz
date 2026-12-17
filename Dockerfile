FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY server.js seed_data.js app.js index.html styles.css schema.sql ./
VOLUME ["/app/data"]
EXPOSE 4173
ENV PORT=4173
CMD ["node", "server.js"]
