FROM node:22-alpine
WORKDIR /app
COPY index.html ./
COPY css ./css
COPY js ./js
COPY server ./server
ENV HOST=0.0.0.0 NODE_ENV=production PORT=3000 DATA_DIR=/data
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server/server.js"]
