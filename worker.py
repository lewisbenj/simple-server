import redis
import json
import os
import time

# Connect to Redis
redis_client = redis.Redis(host=os.getenv('REDIS_HOST'), port=int(os.getenv('REDIS_PORT')), decode_responses=True)

def process_task(task_data):
    # Simulate heavy processing
    time.sleep(2)  # Simulate complex computation
    result = f"Processed: {task_data['content'].upper()}"
    print(f"Task {task_data['id']} processed: {result}")
    return result

def main():
    print("Python worker started")
    while True:
        # Get task from Redis queue
        task = redis_client.brpop('tasks', timeout=5)
        if task:
            _, task_json = task
            task_data = json.loads(task_json)
            process_task(task_data)
            # In a real scenario, update MongoDB via API or direct connection
            print(f"Task {task_data['id']} completed")

if __name__ == "__main__":
    main()