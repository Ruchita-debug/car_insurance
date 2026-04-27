import json

json_file = json.load(open("COCO_val_annos.json"))

images = json_file["images"]
annotations = json_file["annotations"]
categories = json_file["categories"]
categories_dict = {cat["id"]: cat["name"] for cat in categories}
images_dict = {img["id"]: img["file_name"] for img in images}

final_images_dict = {img["file_name"]: [] for img in images}

def convert_bbox_coco2yolo(img_width, img_height, bbox):
    """
    Convert bounding box from COCO  format to YOLO format

    Parameters
    ----------
    img_width : int
        width of image
    img_height : int
        height of image
    bbox : list[int]
        bounding box annotation in COCO format: 
        [top left x position, top left y position, width, height]

    Returns
    -------
    list[float]
        bounding box annotation in YOLO format: 
        [x_center_rel, y_center_rel, width_rel, height_rel]
    """
    
    # YOLO bounding box format: [x_center, y_center, width, height]
    # (float values relative to width and height of image)
    x_tl, y_tl, w, h = bbox

    dw = 1.0 / img_width
    dh = 1.0 / img_height

    # x_center = x_tl + w / 2.0
    # y_center = y_tl + h / 2.0

    # x = x_center * dw
    # y = y_center * dh

    x = x_tl * dw
    y = y_tl * dh

    w = w * dw
    h = h * dh

    return x, y, w, h

for annotation in annotations:
    image_id = annotation["image_id"]
    bbox = annotation["bbox"]
    category_id = annotation["category_id"]
    image_name = images_dict[image_id]
    x, y, w, h = convert_bbox_coco2yolo(1024, 1024, bbox)
    tag_json = {
          "tag": categories_dict[category_id],
          "left": x,
          "top": y,
          "width": w,
          "height": h
    },
    final_images_dict[image_name].append(tag_json)

output_image_dict = [{"filename": image_name,"tags": [tag[0] for tag in tags]} for image_name, tags in final_images_dict.items()]

final_dict = {
  "files": output_image_dict
}

with open('label_train.json', 'w') as f:
    json.dump(final_dict, f)