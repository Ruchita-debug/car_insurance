import os
import openai
from dotenv import load_dotenv
import json


class OpenAIServices:
    def __init__(self) -> None:
        # Load variables from .env file
        self.image_details = {}
        with open("Inference/inputs/image_details.json") as f:
            self.image_details = json.load(f)
        load_dotenv(".env")
        self.deployment_name = os.getenv("DEPLOYMENT_NAME")
        openai.api_key = os.getenv("OPENAI_API_KEY")
        openai.api_base = os.getenv("OPENAI_API_BASE")
        openai.api_type = os.getenv("OPENAI_API_TYPE")
        openai.api_version = os.getenv("OPENAI_API_VERSION")

    def create_prompt(self, make, model, costs):
        # for image in self.image_details["data"]:
        #     if image["make"] == make and image["model"] == model:
        #         car_details = image
        details = f""""make: {make},\n model: {model}\n
        """
        # details += f"""date: {car_details["date"]},location: {car_details["location"]},starting_price: {car_details["starting_price"]}, engine: {car_details["engine"]}, mileage : {car_details["mileage"]}, feual_type: {car_details["feual_type"]}, transmission: {car_details["transmission"]}"""
        for i, cost in enumerate(costs):
            details += f"damage panel id: {i+1}\n, panel name: {cost['panel_name']},\n damage percentage {cost['iou']:.2f}%\n damage level:{cost['damage']}\n Expected Part cost: {cost['panel_price']}INR\n"
        # details += f"{costs}"
        prompt = f"describe possible accident story and comment on the final cost of repair with mechanical on below data:\n{details}"
        return prompt

    def get_gpt_reponse_data(self, prompt: str):
        try:
            SYSTEM_MESSAGE = """
                You are an AI assistant that is knowledgeable in details related to cars. You are tasked with helping me generate descriptions and commentary for each of the inputs I give:

                Example Input:
                {
                    Model : GLS/C-class,
                    Make : Mercedies ,
                    Headlamp : {damage:100%, price:₹300},
                    Bumper : {damage:20%, price:₹400},
                }

                Expected output format:
                <A descriptive commentary based on the data>
                """
            response = openai.ChatCompletion.create(
                engine="innovation4",  # The deployment name you chose when you deployed the ChatGPT or GPT-4 model.
                messages=[
                    {"role": "system", "content": SYSTEM_MESSAGE},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.5,
                max_tokens=800,
                top_p=0.95,
                frequency_penalty=0,
                presence_penalty=0,
                stop=None,
            )
            response_data = response.choices[0].message["content"]
            # print(response_data)
            # return {
            #     "description": response_data[0],
            #     "calculation": response_data[1],
            #     "commentary": response_data[2],
            # }
            return {
                "evaluation_remark": response_data,
            }
        except Exception as e:
            print("Error getting project", e)
            return {"status": "error", "message": str(e)}
