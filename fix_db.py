import sqlite3
conn = sqlite3.connect('db.sqlite3')
cursor = conn.cursor()
sql = """
CREATE TABLE IF NOT EXISTS "product_images" (
    "id" integer NOT NULL PRIMARY KEY AUTOINCREMENT,
    "image" varchar(100) NOT NULL,
    "order" integer NOT NULL,
    "is_primary" bool NOT NULL,
    "alt_text" varchar(200) NOT NULL,
    "created_at" datetime NOT NULL,
    "product_id" bigint NOT NULL REFERENCES "products" ("id") DEFERRABLE INITIALLY DEFERRED
);
"""
cursor.execute(sql)
cursor.execute('CREATE INDEX IF NOT EXISTS "product_images_product_id_28ebf5f0" ON "product_images" ("product_id")')
conn.commit()
conn.close()
print("Table created successfully")
