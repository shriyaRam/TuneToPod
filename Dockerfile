FROM node:22.13.0

WORKDIR /usr/src/app

RUN npm install swagger-jsdoc 
RUN npm install swagger-ui-express
RUN install express
RUN npm install cors
RUN npm install pg

# Copy the rest of your application files
COPY . .

CMD ["node"]