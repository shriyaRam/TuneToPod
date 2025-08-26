# TuneToPod

Our system recommends podcasts based on a user’s song input by extracting **semantic themes** from both songs and podcasts. We analyze **lyrics**, **descriptions**, and **metadata** to match podcasts with songs using a blend of **semantic similarity**, **keyword overlap**, and **thematic alignment**.

---

## Key Features

Our two-page application works as follows:

- **Page 1:** Users input a song and receive **curated podcast recommendations** based on semantic and thematic alignment.

- **Page 2:** Displays **aggregate insights** on the music and podcast dataset, offering a deeper look into the content landscape powering the recommendations.

---

## Recommendation Strategy

Podcasts are ranked using a combination of:

- **Vector Similarity:** Comparing song and podcast embeddings for semantic alignment.
- **Keyword and Theme Overlap:** Identifying common themes between song lyrics and podcast descriptions.
- **Popularity Metrics:** Considering user ratings and listen counts to promote high-quality content.

---

## Project Structure



Structure of Files:
<pre> 
  ├── data/ 
  │ ├── raw/ # Unprocessed data like original songs and podcast datasets 
  │ ├── processed/ # Cleaned and formatted data used for modeling and recommendation 
  │ │ ├── embeddings/ # Podcast and song embeddings 
  │ ├── models/ 
  │ ├── TBD 
  │ ├── TBD 
  │ ├── notebooks/ 
  │ ├── preprocessing_embeddings.ipynb # Data preprocessing and embedding creation 
  │ ├── Uploading data to database.ipynb # Python script to upload all data to the database 
  │ ├── app/ # Application frontend/backend (TBD) 
  │ ├── requirements.txt # Dependencies required to run the project 
  ├── README.md # This file </pre>

## Dev Setup
### Docker
- From root of the project, build container
```bash
docker build . -t 5500-proj-image
```
- Run the container mounting local filesystem to container
  - Windows 
    ```bash
    docker run -it -v ${PWD}:/usr/src/app 5500-proj-image
    ```

### Manual
Make sure to run the following commands. To make it easier try `npm install`:
- Express
```bash
npm install express
```
- Cors:
```bash
npm install cors
```
- Install Postgress Client
```bash
npm install pg
```
- Swagger API documentation
```bash
npm install swagger-jsdoc swagger-ui-express
```
