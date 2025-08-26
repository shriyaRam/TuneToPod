import pandas as pd
import psycopg2
import threading

def save_podcastShows(cursor, conn, row):
    show_uri = row['show_uri']
    name = row['name']
    description = row['description']
    publisher = row['publisher']
    media_type = row['media_type']
    link = row['link']

    try:
        cursor.execute(
            "INSERT INTO podcastshows (show_uri, name, description, publisher, media_type, link) VALUES (%s, %s, %s, %s, %s, %s)",
            (show_uri, name, description, publisher, media_type, link)
        )
        conn.commit()  # Commit after each successful insert
    except psycopg2.Error as e:
        print(f"Error inserting row: {row}")
        print(f"Error: {e}")
        conn.rollback()  # Rollback if error occurred

def save_song(cursor, conn, row):
    song_id = row['song_id']
    artist = row['artist']
    lyrics = row['lyrics']
    title = row['title']
    valence = row['valence']
    embedding = None
    
    try:
        cursor.execute(
            "INSERT INTO songs (song_id, title, artist, valence, lyrics) VALUES (%s, %s, %s, %s, %s)",
            (song_id, title, artist, valence, lyrics)
        )
        conn.commit()  # Commit after each successful insert
    except psycopg2.Error as e:
        print(f"Error inserting row: {row}")
        print(f"Error: {e}")
        conn.rollback()  # Rollback if error occurred


def save_podcastEpisodes(cursor, conn, row):
    episode_uri = row['episode_uri']
    show_uri = row['show_uri']
    name = row['name']
    description = row['description']
    release_date = row['release_date']
    language = row['language']
    duration_ms = row['duration_ms']
    explicit = row['explicit']
    
    try:
        cursor.execute(
            "INSERT INTO podcastepisodes (episode_uri, show_uri, name, description, release_date, language, duration_ms, explicit) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
            (episode_uri, show_uri, name, description, release_date, language, duration_ms, explicit)
        )
        conn.commit()  # Commit after each successful insert
    except psycopg2.Error as e:
        print(f"Error inserting row: {row}")
        print(f"Error: {e}")
        conn.rollback()  # Rollback if error occurred

def save_ranking(cursor, conn, row):
    episode_uri = row['episode_uri']
    date = row['date']
    region = row['region']
    rank = row['rank']
    
    try:
        cursor.execute(
            "INSERT INTO ranking (episode_uri, date, region, rank) VALUES (%s, %s, %s, %s)",
            (episode_uri, date, region, rank)
        )
        conn.commit()  # Commit after each successful insert
    except psycopg2.Error as e:
        print(f"Error inserting row: {row}")
        print(f"Error: {e}")
        conn.rollback()  # Rollback if error occurred


def save_to_db(i, df):
    print(f"Thread: {i} started")
    DB_HOST = "cis5500-project-db.crv4fykftdsx.us-east-1.rds.amazonaws.com"
    DB_PORT = "5432"  # Default PostgreSQL port
    DB_NAME = "postgres"
    DB_USER = "master"
    DB_PASSWORD = "cis505-proj-*"

    conn = psycopg2.connect(
        host=DB_HOST,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        port=DB_PORT
    )

    cursor = conn.cursor()

    # Insert rows from DataFrame into PostgreSQL
    for _, row in df.iterrows():
        # save_song(cursor, conn, row)
        # save_podcastShows(cursor, conn, row)
        # save_podcastEpisodes(cursor, conn, row)
        save_ranking(cursor, conn, row)

    # Commit and close connection
    conn.commit()
    cursor.close()
    conn.close()

    print(f"DataFrame chunk {i} data inserted successfully!")
    print(f"Thread: {i} finished")


def main():
    path = 'ranking.csv'
    df = pd.read_csv(path)
    # df.drop_duplicates(['episode_uri', 'show_uri'], inplace=True)

    # Split df into chunks of n rows
    chunks = [df[i:i + 10000] for i in range(0, df.shape[0], 10000)]

    threads = []
    for i, chunk in enumerate(chunks):
        thread = threading.Thread(target=save_to_db, args=(i, chunk,))
        threads.append(thread)
        thread.start()

    for thread in threads:
        thread.join()

    return

if __name__ == '__main__':
    main()