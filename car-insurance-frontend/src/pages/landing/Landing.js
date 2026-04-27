import { useState, useEffect } from "react";

import { capitalCase } from "change-case";
import { filter } from "lodash";
// @mui
import {
  Card,
  Table,
  Stack,
  Paper,
  Button,
  Checkbox,
  TableRow,
  TableBody,
  TableCell,
  Container,
  Dialog,
  Typography,
  TableContainer,
  TablePagination,
} from "@mui/material";
// // components
import Scrollbar from "components/scrollbar";
import TextMaxLine from "components/textmaxline";
//axios
import axios from "axios";
//React router
import { Link as RouterLink, useLocation } from "react-router-dom";
// // sections
import { ClientListHead, ClientListToolbar } from "./sections";
import Upload from "./upload";
//phosphor icons
import { Plus } from "@phosphor-icons/react";
// // mock

const TABLE_HEAD = [
  { id: "claim_id", label: "Claim ID", alignRight: false },
  { id: "date", label: "Claim Date", alignRight: false },
  {
    id: "accident_description",
    label: "Accident Description",
    alignRight: false,
  },
  { id: "make", label: "Make", alignRight: false },
  { id: "model", label: "Model", alignRight: false },
  { id: "" },
];

// ----------------------------------------------------------------------

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

function getComparator(order, orderBy) {
  return order === "desc"
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function applySortFilter(array, comparator, query) {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  console.log(array);
  if (query) {
    return filter(
      array,
      (_claim) =>
        _claim.claim_id.toLowerCase().indexOf(query.toLowerCase()) !== -1
    );
  }
  return stabilizedThis.map((el) => el[0]);
}

const Landing = () => {
  const { pathname } = useLocation();
  console.log(pathname);
  const [claimList, setClaimList] = useState([]);

  const [page, setPage] = useState(0);

  const [order, setOrder] = useState("asc");

  const [selected, setSelected] = useState([]);

  const [orderBy, setOrderBy] = useState("name");

  const [filterName, setFilterName] = useState("");

  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [open, setOpen] = useState(false);
  const handleClickOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    axios
      .get("/car_details/")
      .then((response) => {
        console.log(response.data);
        setClaimList(response.data.data);
      })
      .catch(function (error) {
        // handle error
        console.log(error);
      });
  }, []);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = claimList.map((n) => n.claim_id);
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, name) => {
    const selectedIndex = selected.indexOf(name);
    let newSelected = [];
    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, name);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setPage(0);
    setRowsPerPage(parseInt(event.target.value, 10));
  };

  const handleFilterByName = (event) => {
    setPage(0);
    setFilterName(event.target.value);
  };

  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - claimList.length) : 0;

  const filteredClaims = applySortFilter(
    claimList,
    getComparator(order, orderBy),
    filterName
  );

  const isNotFound = !filteredClaims.length && !!filterName;
  return (
    <>
      <Container>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          mb={2}
        >
          <Typography variant="h5" gutterBottom>
            Claims
          </Typography>
          <Button
            variant={"contained"}
            startIcon={<Plus />}
            onClick={handleClickOpen}
          >
            Add Claim
          </Button>
          <Dialog open={open}>
            <Upload handleClose={handleClose} />
          </Dialog>
        </Stack>

        <Card>
          <ClientListToolbar
            numSelected={selected.length}
            filterName={filterName}
            onFilterName={handleFilterByName}
          />

          <Scrollbar>
            <TableContainer sx={{ minWidth: 800 }}>
              <Table>
                <ClientListHead
                  order={order}
                  orderBy={orderBy}
                  headLabel={TABLE_HEAD}
                  rowCount={claimList.length}
                  numSelected={selected.length}
                  onRequestSort={handleRequestSort}
                  onSelectAllClick={handleSelectAllClick}
                />
                <TableBody>
                  {filteredClaims
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row) => {
                      const {
                        claim_id,
                        date,
                        accident_description,
                        make,
                        model,
                        path,
                        location,
                        fuel_type,
                        engine,
                      } = row;
                      const selectedClaim = selected.indexOf(claim_id) !== -1;

                      return (
                        <TableRow
                          hover
                          key={claim_id}
                          tabIndex={-1}
                          role="checkbox"
                          selected={selectedClaim}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={selectedClaim}
                              onChange={(event) => handleClick(event, claim_id)}
                            />
                          </TableCell>

                          <TableCell
                            sx={{ width: 150 }}
                            component="th"
                            scope="row"
                            padding="none"
                          >
                            <Typography variant="subtitle2" noWrap>
                              {claim_id}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ width: 150 }} align="left">
                            {date}
                          </TableCell>

                          <TableCell align="left">
                            <TextMaxLine maxLine={2}>
                              {accident_description}
                            </TextMaxLine>
                          </TableCell>

                          <TableCell align="left">
                            {capitalCase(make)}
                          </TableCell>

                          <TableCell align="left">
                            {capitalCase(model)}
                          </TableCell>

                          <TableCell align="right">
                            <RouterLink
                              style={{ textDecoration: "none" }}
                              to={{
                                pathname: `${pathname}/${claim_id}`,
                              }}
                              state={{
                                date,
                                make,
                                model,
                                engine,
                                location,
                                fuel_type,
                                path,
                              }}
                            >
                              <Button
                                color={"error"}
                                size={"small"}
                                variant={"outlined"}
                              >
                                View
                              </Button>
                            </RouterLink>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  {emptyRows > 0 && (
                    <TableRow style={{ height: 53 * emptyRows }}>
                      <TableCell colSpan={6} />
                    </TableRow>
                  )}
                </TableBody>

                {isNotFound && (
                  <TableBody>
                    <TableRow>
                      <TableCell align="center" colSpan={6} sx={{ py: 3 }}>
                        <Paper
                          sx={{
                            textAlign: "center",
                          }}
                        >
                          <Typography variant="h6" paragraph>
                            Not found
                          </Typography>

                          <Typography variant="body2">
                            No results found for &nbsp;
                            <strong>&quot;{filterName}&quot;</strong>.
                            <br /> Try checking for typos or using complete
                            words.
                          </Typography>
                        </Paper>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                )}
              </Table>
            </TableContainer>
          </Scrollbar>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={claimList.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Card>
      </Container>
    </>
  );
};

export default Landing;
