import * as React from 'react';
import Typography from '@mui/material/Typography';

export default function TextMaxLine({ maxLine, children, ...props }) {
	return (
		<Typography sx={maxLine ? { display: '-webkit-box', overflow: 'hidden', WebkitBoxOrient: 'vertical', WebkitLineClamp: maxLine } : undefined} {...props}>
			{children}
		</Typography>
	);
}
