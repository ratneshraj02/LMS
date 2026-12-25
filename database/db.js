import mongoose from 'mongoose';

const MAX_RETRIES = 3;
const RETRY_INTERVAL = 5000; //5 seconds

class DatabaseConnection {
	constructor() {
		try {
			this.retryCount = 0;
			this.isConnected = false;

			// Configure mongoose setting
			mongoose.set('strictQuery', true);

			mongoose.connection.on('connected', () => {
				console.log('MONGODB CONNECTED SUCCESSFULLY');
				this.isConnected = true;
			});

			mongoose.connection.on('error', () => {
				console.log('MONGODB CONNECTION ERROR');
				this.isConnected = false;
			});

			mongoose.connection.on('disconnected', () => {
				console.log('MONGODB DISCONNECTED');
				this.isConnected = false;

				//TODO : attempt a reconnection
			});
		} catch (error) {}
	}

	async connectDB() {
		try {
			if (!process.env.MONGODB_URL) {
				throw new Error('MONGODB_URL is not defined in env variables');
			}

			const connectionOptions = {
				useNewUrlParser: true,
				useUnifiedTopology: true,
				maxPoolSize: 10,
				serverSelectionTimeOut: 5000,
				socketTimeoutMS: 45000,
				family: 4, //use IPv4
			};

			if (process.env.NODE_ENV) {
				mongoose.set('debug', true);
			}

			await mongoose.connect(process.env.MONGODB_URL, connectionOptions);
			this.retryCount = 0; //reset retry count on success
		} catch (error) {
			console.error(error.message);
			await this.handleConnectionError();
		}
	}

	async handleConnectionError() {
		if (this.retryCount < MAX_RETRIES) {
			this.retryCount++;
			console.log(
				`Retrying Connection .... Attempt ${this.retryCount} of ${MAX_RETRIES}`,
			);
			await new Promise(
				(resolve) =>
					setTimeout(() => {
						resolve;
					}),
				RETRY_INTERVAL,
			);
			return this.connectDB();
		} else {
			console.error(
				`Failed to connect to MONGODB after ${MAX_RETRIES} attempt`,
			);
			process.exit(1);
		}
	}

	async handleDisconnection() {
		if (!this.isConnected) {
            console.log('Attempting to reconnected to MONGODB');
            this.connect();
		}
    }
    
    async handleAppTermination() {
        try {
            await mongoose.connection.close();
            console.log("MongoDB connection closed throught app termin ")
            process.exit(0);
        } catch (error) {  
            console.log(`Error during database connection`);
            process.exit(1);
        }
    }
}
