import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';

dotenv.config();

const PORT = process.env.PORT;
const app = express();

//logging middleware
if (process.env.NODE_ENV == 'development') {
	app.use(morgan('dev'));
}
//Body Parser Middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

//Global Error Handler
app.use((er, req, res, next) => {
	console.error(err.stack);

	res.status(err.status || 500).json({
		status: 'error',
		message: err.message || 'Internal sever error',
		...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
	});
});

//API route

//It should be always at bottom
//404 handler
app.use((req, res) => {
	res.status(404).json({
		status: 'error',
		message: 'Route not found !!',
	});
});

app.listen(PORT, () => {
	console.log(
		`Server is listening port ${PORT} on ${process.env.NODE_ENV} mode`,
	);
});
