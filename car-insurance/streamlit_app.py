import streamlit as st
from PIL import Image
from Inference.test_detector import get_inference

st.title("🚗Automobile Insurance Claim AI")
st.sidebar.title("User Inputs")
brand_name = st.sidebar.text_input("Brand Name:")
model_name = st.sidebar.text_input("Model Name:")
car_image = st.sidebar.file_uploader("Upload Image", type=["jpg", "png", "jpeg"])

# Every form must have a submit button.
submitted = st.sidebar.button("Submit")

if submitted:
    output_image, costs = get_inference(car_image)
    if car_image is not None:
        image = Image.open(output_image)
    st.image(image, width=300)
    for cost in costs:
        st.write(
            f"**{cost[0]}** is having **{cost[1]:.2f}%** **{cost[2]}** intensity damage which can cost around $**{cost[3]:.2f}**"
        )
    # st.write(costs)
