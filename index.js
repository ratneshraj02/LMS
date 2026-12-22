import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const PORT = process.env.PORT;
const app = express();

app.listen(PORT, () => {
	console.log(
		`Server is listening port ${PORT} on ${process.env.NODE_ENV} mode`,
	);
});
