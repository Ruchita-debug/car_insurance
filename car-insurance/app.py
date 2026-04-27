from fastapi import FastAPI, Form, UploadFile, File

# from typing import Annotated
import aiofiles
from pydantic import BaseModel
from typing import List
from Inference.test_detector import get_inference
from gpt_commentry.desc_gen import OpenAIServices
import json
import base64
from fastapi.middleware.cors import CORSMiddleware
import string, random
import datetime
import logging

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(message)s", filename="./logs.txt"
)


app = FastAPI()
origins = ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/car_details/")
async def get_item():
    items = json.load(open("Inference/inputs/image_details.json"))
    print("dadwawdwsaefhbeaw;rgferfgb")
    return items


@app.post("/get_image")
async def get_image(file_path: str):
    files = file_path.split(",")
    images = []

    for path in files:
        with open(path, "rb") as f:
            images.append(base64.b64encode(f.read()))

    return images


@app.post("/images")
async def create_upload_file(file_path: str, make: str, model: str):
    output_image_path, costs = get_inference(file_path, make, model)
    oai = OpenAIServices()
    prompt = oai.create_prompt(make, model, costs)
    gpt_response = oai.get_gpt_reponse_data(prompt)
    with open(output_image_path, "rb") as f:
        base64image = base64.b64encode(f.read())
    return {"file": base64image, "costs": costs, "gpt_response": gpt_response}


@app.post("/uploadfiles/")
async def create_upload_file(files: List[UploadFile] = File(...)):
    fileNames = []

    for file in files:
        fileNames.append(file.filename)

    return {"fileNames": fileNames}


@app.post("/add_claim")
async def create_upload_file(
    engine: str,
    make: str,
    model: str,
    location: str,
    description: str,
    fuel_type: str,
    user: str,
    files: List[UploadFile] = File(...),
) -> str:
    items = json.load(open("Inference/inputs/image_details.json"))
    destination_file_paths = []
    # print(files)
    for file in files:
        # print(file)
        image_name = (
            str(datetime.datetime.now().strftime("%Y_%m_%d_%I_%M_%S_%p"))
            + file.filename
        )
        destination_file_path = (
            "Inference/inputs/images/" + image_name
        )  # output file path
        destination_file_paths.append(destination_file_path)
        async with aiofiles.open(destination_file_path, "wb") as out_file:
            while content := await file.read(1024):  # async read file chunk
                await out_file.write(content)  # async write file chunk
    items["data"].append(
        {
            "claim_id": "".join(
                random.choices(
                    string.ascii_letters + "0123456789012345678901234567890123456789",
                    k=9,
                )
            ),
            "make": make.lower(),
            "model": model.lower(),
            "user": user,
            "status": "Submitted",
            "date": datetime.datetime.now().strftime("%b %d, %Y"),
            "location": location,
            "engine": engine,
            "fuel_type": fuel_type,
            "path": destination_file_paths,
            "accident_description": description,
        }
    )

    with open("Inference/inputs/image_details.json", "w") as outfile:
        json.dump(items, outfile)
    return "success"


@app.post("/update_claim_status")
async def update_claim_status(claim_id: str, claim_status: str):
    items = json.load(open("Inference/inputs/image_details.json"))
    for i, item in enumerate(items["data"]):
        if claim_id == item["claim_id"]:
            item["status"] = claim_status
            items["data"][i] = item
    with open("Inference/inputs/image_details.json", "w") as outfile:
        json.dump(items, outfile)
    return items
