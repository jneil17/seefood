# Databricks notebook source
# MAGIC %md
# MAGIC # Not Hotdog - Demo Reset
# MAGIC Truncate classifications and optionally verify data.

# COMMAND ----------

# MAGIC %md
# MAGIC ## Reset Data

# COMMAND ----------

import psycopg2
import os

# Get connection from secrets
db_url = dbutils.secrets.get(scope="not-hotdog", key="database-url")

conn = psycopg2.connect(db_url)
cur = conn.cursor()

cur.execute("TRUNCATE TABLE classifications")
conn.commit()
print("Classifications table truncated.")

# COMMAND ----------

# MAGIC %md
# MAGIC ## Verify

# COMMAND ----------

cur.execute("SELECT COUNT(*) FROM classifications")
count = cur.fetchone()[0]
print(f"Row count after reset: {count}")

cur.close()
conn.close()
