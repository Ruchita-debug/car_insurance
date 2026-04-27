from azure.cognitiveservices.vision.customvision.prediction import (
    CustomVisionPredictionClient,
)
from msrest.authentication import ApiKeyCredentials
from matplotlib import pyplot as plt
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import os
import json
from dotenv import load_dotenv


def get_points_and_tags(results, h, w):
    output = []
    for prediction in results.predictions:
        # Only show objects with a > 90% probability
        if (prediction.probability * 100) > 90:
            # Box coordinates and dimensions are proportional - convert to absolutes
            left = prediction.bounding_box.left * w
            top = prediction.bounding_box.top * h
            height = prediction.bounding_box.height * h
            width = prediction.bounding_box.width * w
            # Draw the box
            points = {"x1": left, "y1": top, "x2": left + width, "y2": top + height}
            output.append([prediction.tag_name, points])
    return output


def save_detection_image(
    part_results, damage_result, image, h, w, outputfile="output.jpg"
):
    # Create a figure for the results
    fig = plt.figure(figsize=(8, 8))
    plt.axis("off")

    # Display the image with boxes around each detected object
    draw = ImageDraw.Draw(image)
    lineWidth = int(w / 100)
    for prediction in part_results.predictions:
        color = "blue"
        # Only show objects with a > 50% probability
        if (prediction.probability * 100) > 90:
            # Box coordinates and dimensions are proportional - convert to absolutes
            left = prediction.bounding_box.left * w
            top = prediction.bounding_box.top * h
            height = prediction.bounding_box.height * h
            width = prediction.bounding_box.width * w
            # Draw the box
            points = (
                (left, top),
                (left + width, top),
                (left + width, top + height),
                (left, top + height),
                (left, top),
            )
            draw.line(points, fill=color, width=lineWidth)
            # Add the tag name and probability
            plt.annotate(
                prediction.tag_name + ": {0:.2f}%".format(prediction.probability * 100),
                (left, top),
                backgroundcolor=color,
            )
    for prediction in damage_result.predictions:
        color = {"high": "red", "med": "orange", "low": "yellow"}
        # Only show objects with a > 50% probability
        if (prediction.probability * 100) > 90:
            # Box coordinates and dimensions are proportional - convert to absolutes
            left = prediction.bounding_box.left * w
            top = prediction.bounding_box.top * h
            height = prediction.bounding_box.height * h
            width = prediction.bounding_box.width * w
            # Draw the box
            points = (
                (left, top),
                (left + width, top),
                (left + width, top + height),
                (left, top + height),
                (left, top),
            )
            selected_color = (
                color[prediction.tag_name] if prediction.tag_name in color else "black"
            )
            draw.line(points, fill=selected_color, width=lineWidth)
            # Add the tag name and probability
            plt.annotate(
                prediction.tag_name + ": {0:.2f}%".format(prediction.probability * 100),
                (left, top),
                backgroundcolor=selected_color,
            )
    plt.imshow(image)
    fig.savefig(f"Inference/results/{outputfile}")
    print("Results saved in ", outputfile)
    return f"Inference/results/{outputfile}"


def get_iop(bb1, bb2):
    """
    Calculate the Intersection over Part (IoP) of two bounding boxes.

    Parameters
    ----------
    bb1 : dict
        Keys: {'x1', 'x2', 'y1', 'y2'}
        The (x1, y1) position is at the top left corner,
        the (x2, y2) position is at the bottom right corner
    bb2 : dict
        Keys: {'x1', 'x2', 'y1', 'y2'}
        The (x, y) position is at the top left corner,
        the (x2, y2) position is at the bottom right corner

    Returns
    -------
    float
        in [0, 1]
    """
    assert bb1["x1"] < bb1["x2"]
    assert bb1["y1"] < bb1["y2"]
    assert bb2["x1"] < bb2["x2"]
    assert bb2["y1"] < bb2["y2"]

    # determine the coordinates of the intersection rectangle
    x_left = max(bb1["x1"], bb2["x1"])
    y_top = max(bb1["y1"], bb2["y1"])
    x_right = min(bb1["x2"], bb2["x2"])
    y_bottom = min(bb1["y2"], bb2["y2"])

    if x_right < x_left or y_bottom < y_top:
        return 0.0

    # The intersection of two axis-aligned bounding boxes is always an
    # axis-aligned bounding box
    intersection_area = (x_right - x_left) * (y_bottom - y_top)

    # compute the area of both AABBs
    bb1_area = (bb1["x2"] - bb1["x1"]) * (bb1["y2"] - bb1["y1"])
    # bb2_area = (bb2["x2"] - bb2["x1"]) * (bb2["y2"] - bb2["y1"])

    # compute the intersection over union by taking the intersection
    # area and dividing it by the sum of prediction + ground-truth
    # areas - the interesection area
    iou = intersection_area / float(bb1_area)
    assert iou >= 0.0
    assert iou <= 1.0
    return iou


def get_cost_estimation(output, make, model):
    cost_mapping = json.load(open("Inference/inputs/cost_mapping.json"))[make][model]
    total_expected_cost = 0
    output_cost = []
    cost_multiplier = (
        1.5  # this variable will ensure that the cost value is good enough
    )
    for part in output["part_detection_results"]:
        damage_price_mapping = {}
        damage_part_detail_mapping = {}
        for damage in output["damage_detect_results"]:
            iou = get_iop(part[1], damage[1])
            part_cost = round(
                cost_mapping[damage[0]][part[0]] * cost_multiplier * iou, 2
            )
            if iou > 0.05:
                if damage[0] in damage_price_mapping:
                    part_cost = max(damage_price_mapping[damage[0]], part_cost)
                damage_price_mapping[damage[0]] = part_cost
                total_expected_cost += part_cost
                damage_part_detail_mapping[damage[0]] = {
                    "panel_name": part[0],
                    "iou": iou * 100,
                    "damage": damage[0],
                    "panel_price": part_cost,
                }
        if "high" in damage_price_mapping:
            output_cost.append(damage_part_detail_mapping["high"])
        elif "med" in damage_price_mapping:
            output_cost.append(damage_part_detail_mapping["med"])
        elif "low" in damage_price_mapping:
            output_cost.append(damage_part_detail_mapping["low"])
    # output_mapping = json.load(open("Inference/results/cost_output.json"))
    # if make not in output_mapping:
    #     output_mapping[make] = {}
    # output_mapping[make][model] = output_cost
    # with open("Inference/results/cost_output.json", "w") as f:
    #     json.dump(output_mapping, f)
    return output_cost


def get_inference(image_file: str, make: str, model: str):
    # Get Configuration Settings
    load_dotenv(".env")
    prediction_endpoint = os.getenv("PredictionEndpoint")
    prediction_key = os.getenv("PredictionKey")
    part_detection_project_id = os.getenv("PartDetectProjectID")
    damage_detection_project_id = os.getenv("DamageDetectProjectID")
    model_name = os.getenv("ModelName")

    # Authenticate a client for the training API
    credentials = ApiKeyCredentials(in_headers={"Prediction-key": prediction_key})
    prediction_client = CustomVisionPredictionClient(
        endpoint=prediction_endpoint, credentials=credentials
    )

    # Load image and get height, width and channels
    image = Image.open(image_file)
    h, w, ch = np.array(image).shape
    output = {}
    # image_file_path = "Inference/inputs/tmp.jpg"
    # image.save(image_file_path)

    # Detect objects in the test image
    with open(image_file, mode="rb") as image_data:
        part_detect_result = prediction_client.detect_image(
            part_detection_project_id, model_name, image_data
        )
        output["part_detection_results"] = get_points_and_tags(part_detect_result, h, w)

    with open(image_file, mode="rb") as image_data:
        damage_detect_results = prediction_client.detect_image(
            damage_detection_project_id, model_name, image_data
        )
        output["damage_detect_results"] = get_points_and_tags(
            damage_detect_results, h, w
        )
    output_image = save_detection_image(
        part_detect_result,
        damage_detect_results,
        image,
        h,
        w,
        outputfile=image_file.split("/")[-1],
    )
    output_cost = get_cost_estimation(output, make, model)
    return output_image, output_cost
