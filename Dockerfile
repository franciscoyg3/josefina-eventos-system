FROM node:26-alpine
LABEL maintainer="claudiofrancisco@gmail.com"
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000
USER node
CMD ["npm", "start"]