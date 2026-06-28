import asyncio
import asyncpg
import sys

async def main():
    try:
        # Connect to the default 'postgres' database
        conn = await asyncpg.connect(user='postgres', password='postgres', host='localhost', port='5432', database='postgres')
        # Create database
        try:
            await conn.execute('CREATE DATABASE virality_simulator')
            print("Database created successfully.")
        except asyncpg.exceptions.DuplicateDatabaseError:
            print("Database already exists.")
        await conn.close()
    except Exception as e:
        print(f"Error connecting to Postgres: {e}")
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
