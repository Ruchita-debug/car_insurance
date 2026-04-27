import React from "react";
//@mui
import {
  Card,
  CardHeader,
  CardActions,
  CardContent,
  TextField,
  Typography,
  IconButton,
  Autocomplete,
} from "@mui/material";
import Grid from "@mui/system/Unstable_Grid";
import LoadingButton from "@mui/lab/LoadingButton";
import { alpha, Stack } from "@mui/system";

//react dropzone
import { useDropzone } from "react-dropzone";
//phosphoricons
import { X } from "@phosphor-icons/react";
import axios from "axios";

const baseStyle = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "20px",
  borderWidth: 2,
  borderRadius: 10,
  borderColor: "#eeeeee",
  borderStyle: "dashed",
  backgroundColor: "#fafafa",
  color: "#bdbdbd",
  outline: "none",
  transition: "border .24s ease-in-out",
};

const focusedStyle = {
  borderColor: "#2196f3",
};

const acceptStyle = {
  borderColor: "#00e676",
};

const rejectStyle = {
  borderColor: "#ffc400",
};

const thumbsContainer = {
  display: "flex",
  flexDirection: "row",
  flexWrap: "wrap",
  marginTop: 16,
};

const thumb = {
  position: "relative",
  display: "inline-flex",
  borderRadius: 2,
  border: "1px solid #eaeaea",
  marginBottom: 8,
  marginRight: 8,
  width: 100,
  height: 80,
  padding: 4,
  boxSizing: "border-box",
};

const thumbInner = {
  display: "flex",
  minWidth: 0,
  overflow: "hidden",
};

const img = {
  display: "block",
  width: "auto",
  height: "100%",
};

const Upload = ({ handleClose }) => {
  const [formValues, setFormValues] = React.useState({
    modelName: "",
    brandName: "",
    description: "",
    engine: "",
    location: "",
    feulType: "",
  });
  const [loading, setLoading] = React.useState(false);
  const [files, setFiles] = React.useState([]);

  const { getRootProps, getInputProps, isFocused, isDragAccept, isDragReject } =
    useDropzone({
      accept: {
        "image/*": [".jpg", ".png", ".jpeg"],
      },
      onDrop: (acceptedFiles) => {
        setFiles(
          acceptedFiles.map((file) =>
            Object.assign(file, {
              preview: URL.createObjectURL(file),
            })
          )
        );
      },
    });

  function handleRemove(name) {
    setFiles(files.filter((file) => file.name !== name));
  }

  const thumbs = files.map((file) => (
    <div style={thumb} key={file.name}>
      <div style={thumbInner}>
        <img
          src={file.preview}
          style={img}
          alt={file.name}
          // Revoke data uri after image is loaded
          onLoad={() => {
            URL.revokeObjectURL(file.preview);
          }}
        />
      </div>
      <IconButton
        sx={{
          position: "absolute",
          top: 2,
          right: 2,
          backgroundColor: (theme) => alpha(theme.palette.error.darker, 0.64),
          "&:hover": {
            backgroundColor: (theme) => alpha(theme.palette.error.darker, 0.8),
          },
        }}
        onClick={() => handleRemove(file.name)}
      >
        <X size={10} color={"#FFFFFF"} />
      </IconButton>
    </div>
  ));

  const style = React.useMemo(
    () => ({
      ...baseStyle,
      ...(isFocused ? focusedStyle : {}),
      ...(isDragAccept ? acceptStyle : {}),
      ...(isDragReject ? rejectStyle : {}),
    }),
    [isFocused, isDragAccept, isDragReject]
  );

  function handleChange(event, label) {
    setFormValues({
      ...formValues,
      [label]: event,
    });
  }

  function handleSubmit() {
    const formData = new FormData();
    formData.append("make", formValues.brandName);
    formData.append("model", formValues.modelName);
    formData.append("description", formValues.description);
    formData.append("engine", formValues.engine);
    formData.append("location", formValues.location);
    formData.append("feul_type", formValues.feulType);
    formData.append("files", files);
    const api = "";
    setLoading(true);
    axios
      .post(api, formData)
      .then((response) => {
        console.log(response.data);
        setLoading(false);
      })
      .catch(function (error) {
        // handle error
        console.log(error);
        setLoading(false);
      });
  }

  return (
    <Card>
      <CardHeader
        sx={{ borderBottom: (theme) => `1px solid ${theme.palette.grey[200]}` }}
        title="Insurance Form"
        action={
          <IconButton onClick={handleClose}>
            <X />
          </IconButton>
        }
      ></CardHeader>
      {/* <Scrollbar> */}
      <CardContent
        sx={{
          height: 300,
          overflowY: "scroll",
          "&::-webkit-scrollbar": {
            width: 5,
          },
          "&::-webkit-scrollbar-track": {
            background: "transperant",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "#C4CDD5",
            borderRadius: "10px",
          },
        }}
      >
        <Grid container spacing={2}>
          <Grid xs={6}>
            <TextField
              fullWidth
              id="brand-name"
              label="Brand Name"
              value={formValues.brandName}
              onChange={(event, value) =>
                handleChange(event.target.value, "brandName")
              }
            />
          </Grid>
          <Grid xs={6}>
            <TextField
              fullWidth
              id="model-name"
              label="Model Name"
              value={formValues.modelName}
              onChange={(event, value) =>
                handleChange(event.target.value, "modelName")
              }
            />
          </Grid>
          <Grid xs={12}>
            <TextField
              fullWidth
              multiline
              rows={3}
              id="description"
              label="Description"
              value={formValues.description}
              onChange={(event, value) =>
                handleChange(event.target.value, "description")
              }
            />
          </Grid>
          <Grid xs={6}>
            <TextField
              fullWidth
              id="engine"
              label="Engine"
              value={formValues.engine}
              onChange={(event, value) =>
                handleChange(event.target.value, "engine")
              }
            />
          </Grid>
          <Grid xs={6}>
            <TextField
              fullWidth
              id="location"
              label="Location"
              value={formValues.location}
              onChange={(event, value) =>
                handleChange(event.target.value, "location")
              }
            />
          </Grid>
          <Grid xs={12}>
            <Autocomplete
              fullWidth
              id="feul-type"
              options={["petrol", "deisel", "gas"]}
              value={formValues.feulType}
              onChange={(event, value) => handleChange(value, "feulType")}
              renderInput={(params) => (
                <TextField {...params} label={"Feul Type"} />
              )}
            />
          </Grid>
          <Grid xs={12}>
            <div {...getRootProps({ style })}>
              <input
                {...getInputProps()}
                directory=""
                webkitdirectory=""
                type={"file"}
              />
              <Typography align="center" color="grey" variant={"subtitle1"}>
                Drag 'n' drop some image files here, or click to select files
              </Typography>
              <Typography variant={"subtitle2"} color="grey">
                Supported file extension ("jpg", "png", "jpeg")
              </Typography>
            </div>
            <aside style={thumbsContainer}>{thumbs}</aside>
          </Grid>
        </Grid>
      </CardContent>
      {/* </Scrollbar> */}
      <CardActions
        sx={{ borderTop: (theme) => `1px solid ${theme.palette.grey[200]}` }}
      >
        <Stack
          direction={"row"}
          justifyContent={"flex-end"}
          sx={{ width: "100%" }}
        >
          <LoadingButton
            color={"error"}
            variant={"outlined"}
            onClick={handleSubmit}
            loading={loading}
            disabled={
              loading ||
              !formValues.modelName ||
              !formValues.brandName ||
              !formValues.description ||
              !formValues.location ||
              !formValues.engine ||
              !formValues.feulType ||
              files.length === 0
            }
          >
            Submit Form
          </LoadingButton>
        </Stack>
      </CardActions>
    </Card>
  );
};

export default Upload;
