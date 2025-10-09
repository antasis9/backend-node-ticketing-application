FROM node:22-alpine

WORKDIR /home/app
COPY . .

RUN npm install

CMD ["npm", "start"]