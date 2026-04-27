import os
from dotenv import load_dotenv
from pathlib import Path
import openai
import json

# Load variables from .env file
config_path = Path('../config_azure.env')
load_dotenv(config_path)

OPENAI_API_TYPE=os.getenv("OPENAI_API_TYPE")
OPENAI_API_VERSION = os.getenv("OPENAI_API_VERSION")
OPENAI_API_BASE = os.getenv("OPENAI_API_BASE")
OPENAI_API_KEY =os.getenv("OPENAI_API_KEY")

openai.api_key = OPENAI_API_KEY
openai.api_base = OPENAI_API_BASE
openai.api_type = OPENAI_API_TYPE
openai.api_version = OPENAI_API_VERSION

with open('./cost_output.json') as f:
    cost_output = json.load(f) 

with open('./image_details.json') as f:
    image_details = json.load(f)

CAR_MAKE = 'tata'  ##change it to what you want
CAR_MODEL = 'harrier' ## change to what you want

keys_nc = ['description', 'path','claim_id'] ##keys not to consider in image_details

for image in image_details['data']:
    if image['make'] == CAR_MAKE and image['model'] == CAR_MODEL:
        car_details = image

cost_details = cost_output[CAR_MAKE][CAR_MODEL]
for key in keys_nc: 
    if key in car_details:
        del car_details[key]

USER_PROMPT = f"""
{car_details}
{cost_details}
"""

SYSTEM_MESSAGE = """
You are an AI assistant that is knowledgeable in details related to cars. You are tasked with helping me generate descriptions and commentary for each of the inputs I give:

Example Input:
{
    Model : GLS/C-class,
    Make : Mercedies ,
    Headlamp : {damage:100%, price:₹300},
    Bumper : {damage:20%, price:₹400},
}

You will have these details about the car. The expected price is the expected amount to be spent on damage recovery. In the example, The Headlamp is 100% damaged and the price of a new headlamp is ₹300, and the bumper is 20% damaged and the price of the new bumper is ₹400. 
In the commentary part don't give redundant details as given in the description. Be different here. The IOU% represents the percentage of damage that has been done to the part.

So the expected cost of recovery is: 
300*100/100 + 400*20/100 = €380.

So the expected cost of recovery is: 
300*100/100 + 400*20/100 = ₹380.
I want the expected cost to be there in the description along with the calculations as shown above.

Expected output format:
Description:  <>
Calculation:<>
Commentry: <A descriptive commentary based on the data>
"""


response = openai.ChatCompletion.create(
    engine="innovation4", # The deployment name you chose when you deployed the ChatGPT or GPT-4 model.
    messages=[
    {"role": "system", "content": SYSTEM_MESSAGE},
    {"role": "user", "content": USER_PROMPT}],
    temperature=0.5,
  max_tokens=800,
  top_p=0.95,
  frequency_penalty=0,
  presence_penalty=0,
  stop=None)

print(response.choices[0].message['content'])