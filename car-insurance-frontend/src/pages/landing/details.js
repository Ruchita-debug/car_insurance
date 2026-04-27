import { useEffect, useState } from "react";

// import { capitalCase } from 'change-case';

//@mui
import {
  Card,
  CardHeader,
  CardActions,
  CardContent,
  Button,
  Link,
  Typography,
} from "@mui/material";
import Grid from "@mui/system/Unstable_Grid";
import { Stack, Container, Box } from "@mui/system";
import LoadingButton from "@mui/lab/LoadingButton";
import { DataGrid } from "@mui/x-data-grid";
//axios
import axios from "axios";
//react router
import { Link as RouterLink, useLocation, useParams } from "react-router-dom";
//phosphor icons
import { ArrowLeft } from "@phosphor-icons/react";
// components
import Label from "components/label";

const Details = (props) => {
  const { claimId } = useParams();
  const { state } = useLocation();
  const [image, setImage] = useState("");
  const [resultImage, setResultImage] = useState("");
  // const [description, setDescription] = useState('');
  // const [commentary, setCommentary] = useState('');
  const [evaluationRemark, setEvaluationRemark] = useState("");
  // const [calculation, setCalculation] = useState('');
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [pageSize, setPageSize] = useState(5);
  useEffect(() => {
    axios
      .post(`/get_image?file_path=${state.path}`)
      .then((response) => {
        // console.log(response.data);
        setImage(response.data);
        // setClaimList(response.data.data);
      })
      .catch(function (error) {
        // handle error
        console.log(error);
      });
  }, [state.path]);

  const columnsStatic = [
    // { field: 'id', headerName: 'ID', width: 100 },
    { field: "panel_name", headerName: "Panel Name", flex: 1 },
    { field: "damage", headerName: "Damage Severity", flex: 1 },
    { field: "panel_price", headerName: "Approved Claim(₹)", flex: 1 },
  ];

  function handleEvaluate() {
    setLoading(true);
    axios
      .post(
        `/images?file_path=${state.path}&make=${state.make}&model=${state.model}`
      )
      .then((response) => {
        console.log(response.data);
        if (response.data.costs.length > 0) {
          const modifiedColumns = [];
          columnsStatic.map((dict) =>
            dict.field === "damage"
              ? modifiedColumns.push({
                  ...dict,
                  headerClassName: "super-app-theme--header",
                  renderCell: (params) => {
                    //   console.log(url + '/' + params.value);
                    return (
                      <>
                        {params.value ? (
                          <Label
                            variant={"soft"}
                            color={
                              params.value === "high"
                                ? "error"
                                : params.value === "med"
                                ? "warning"
                                : "primary"
                            }
                          >
                            {params.value}
                          </Label>
                        ) : null}
                      </>
                    );
                  },
                })
              : modifiedColumns.push({
                  ...dict,
                  headerClassName: "super-app-theme--header",
                })
          );

          const rows = response.data.costs.map((item) => ({
            panel_name: item.panel_name,
            iou: item.iou,
            damage: item.damage,
            panel_price: item.panel_price,
          }));

          setColumns(modifiedColumns);
          setRows(rows);
        }

        setResultImage(response.data.file);
        // setDescription(response.data.gpt_response.description);
        // setCalculation(response.data.gpt_response.calculation);
        // setCommentary(response.data.gpt_response.commentary);
        setEvaluationRemark(response.data.gpt_response.evaluation_remark);
        setLoading(false);
      })
      .catch(function (error) {
        // handle error
        console.log(error);
        setLoading(false);
      });
  }

  return (
    <>
      <Container maxWidth={"md"}>
        <Card sx={{ mb: 2 }}>
          <CardHeader
            sx={{
              height: 100,
              // '& .MuiCardHeader-title': {
              // 	marginBottom: -10,
              // },
              "& .MuiCardHeader-subheader": {
                color: (theme) => theme.palette.common.white,
              },
              color: (theme) => theme.palette.common.white,
              backgroundColor: (theme) => theme.palette.primary.darker,
              borderBottom: (theme) => `1px solid ${theme.palette.grey[200]}`,
            }}
            title={claimId}
            subheader={"Claim ID"}
            action={
              <Link
                component={RouterLink}
                to={"/app"}
                sx={{ textDecoration: "none" }}
              >
                <Button
                  variant={"outlined"}
                  color={"warning"}
                  startIcon={<ArrowLeft size={20} />}
                >
                  Go back
                </Button>
              </Link>
            }
          ></CardHeader>
          <CardContent>
            <Grid container spacing={2}>
              <Grid xs={12}>
                <Stack
                  direction={"row"}
                  justifyContent={"space-between"}
                  spacing={2}
                >
                  {Object.entries(state)
                    .slice(0, -1)
                    .map(([key, value], index) => (
                      <Stack
                        direction={"column"}
                        spacing={1}
                        key={index}
                        justifyContent={"flex-start"}
                      >
                        <Typography variant={"overline"}>{key}</Typography>
                        <Typography variant={"caption"}>{value}</Typography>
                      </Stack>
                    ))}
                </Stack>
              </Grid>
              <Grid xs={12}>
                <img
                  style={{ borderRadius: "10px" }}
                  src={`data:image/jpeg;base64,${image}`}
                  width="100%"
                  height={400}
                  alt={"input-damaged"}
                />
              </Grid>
            </Grid>
          </CardContent>
          <CardActions
            sx={{
              borderTop: (theme) => `1px solid ${theme.palette.grey[200]}`,
            }}
          >
            <Stack
              direction={"row"}
              justifyContent={"flex-end"}
              sx={{ width: "100%" }}
            >
              <LoadingButton
                color={"error"}
                variant={"outlined"}
                loading={loading}
                onClick={handleEvaluate}
              >
                Evaluate
              </LoadingButton>
            </Stack>
          </CardActions>
        </Card>
      </Container>
      {resultImage.length > 0 ? (
        <Grid container spacing={2}>
          <Grid xs={12}>
            <Typography variant={"h6"}>Output</Typography>
          </Grid>
          <Grid xs={6}>
            <img
              style={{ borderRadius: "10px" }}
              src={`data:image/jpeg;base64,${resultImage}`}
              width="100%"
              height={500}
              alt={"resulting-annotations"}
            />
          </Grid>
          <Grid xs={6}>
            <Card sx={{ boxShadow: "none", height: "100%" }}>
              <CardContent
                sx={{
                  padding: 0,
                  height: 500,
                  "&:last-child": { pb: "0px" },
                  "& .super-app-theme--header": {
                    backgroundColor: (theme) => theme.palette.primary.darker,
                    color: (theme) => theme.palette.common.white,
                  },
                }}
              >
                <DataGrid
                  getRowId={(row) => row["iou"]}
                  sortBy={"part_price"}
                  rows={rows}
                  columns={columns}
                  pageSize={pageSize}
                  rowsPerPageOptions={[5, 10, 20]}
                  onPageSizeChange={(newPage) => setPageSize(newPage)}
                  height={300}
                />
              </CardContent>
            </Card>
          </Grid>
          {/* <Grid xs={12}>
            <Stack direction={"column"} spacing={1}>
              <Typography variant={"h6"}>Description</Typography>
              <Box
                sx={{
                  backgroundColor: (theme) => theme.palette.grey[300],
                  padding: 2,
                  borderRadius: "8px",
                }}
              >
                <Typography variant={"body1"}>{description}</Typography>
              </Box>
            </Stack>
          </Grid>
          <Grid xs={12}>
            <Stack direction={"column"} spacing={1}>
              <Typography variant={"h6"}>Calculations</Typography>
              <Box
                sx={{
                  backgroundColor: (theme) => theme.palette.grey[300],
                  padding: 2,
                  borderRadius: "8px",
                }}
              >
                <Typography variant={"body1"}>{calculation}</Typography>
              </Box>
            </Stack>
          </Grid>
          <Grid xs={12}>
            <Stack direction={"column"} spacing={1}>
              <Typography variant={"h6"}>Commentary</Typography>
              <Box
                sx={{
                  backgroundColor: (theme) => theme.palette.grey[300],
                  padding: 2,
                  borderRadius: "8px",
                }}
              >
                <Typography variant={"body1"}>{commentary}</Typography>
              </Box>
            </Stack>
          </Grid> */}
          <Grid xs={12}>
            <Stack direction={"column"} spacing={1}>
              <Typography variant={"h6"}>Evaluation Remark</Typography>
              <Box
                sx={{
                  backgroundColor: (theme) => theme.palette.grey[300],
                  padding: 2,
                  borderRadius: "8px",
                }}
              >
                <Typography variant={"body1"}>{evaluationRemark}</Typography>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      ) : undefined}
    </>
  );
};

export default Details;
