import { alpha } from '@mui/system';

// ----------------------------------------------------------------------

export default function AppBar(theme) {
	return {
		MuiAppBar: {
			styleOverrides: {
				colorDefault: {
					backgroundColor: alpha(theme.palette.common.white, 0.8),
					color: theme.palette.grey[800],
					backdropFilter: `blur('8px)`,
					boxShadow: `inset 0px -1px 1px ${theme.palette.grey[100]}`,
				},
			},
		},
	};
}
