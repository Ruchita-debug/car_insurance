// import PropTypes from 'prop-types';
// @mui
import { styled } from "@mui/material/styles";
import { AppBar, Toolbar, Typography } from "@mui/material";
import { Container } from "@mui/system";
import { Grid, Box } from "@mui/material";
// utils
import { bgBlur } from "helpers/cssStyles";
import CompanyLogo from "assets/images/logos/LTIMindtree.png";
// components
//

// ----------------------------------------------------------------------

const HEADER_MOBILE = 64;

const HEADER_DESKTOP = 72;

const StyledRoot = styled(AppBar)(({ theme }) => ({
  ...bgBlur({ color: theme.palette.background.default }),
  boxShadow: "none",
}));

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  minHeight: HEADER_MOBILE,
  [theme.breakpoints.up("lg")]: {
    minHeight: HEADER_DESKTOP,
    padding: theme.spacing(0, 5),
  },
}));

// ----------------------------------------------------------------------

// Header.propTypes = {
// 	onOpenNav: PropTypes.func,
// };

export default function Header() {
  return (
    <StyledRoot>
      <StyledToolbar>
        <Container maxWidth={"lg"}>
          <Grid
            container
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography color={"text.primary"} variant={"h4"}>
              RapidClaim
            </Typography>
            <Box
              component="img"
              alt="Company logo."
              sx={{ height: "60px" }}
              src={CompanyLogo}
            />
          </Grid>
        </Container>
      </StyledToolbar>
    </StyledRoot>
  );
}
