const mongoose = require('mongoose');
const { URL } = require('url');

const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;
    
    // Force direct connection format instead of SRV
    if (uri && uri.startsWith('mongodb+srv://')) {
      uri = uri.replace('mongodb+srv://', 'mongodb://');
      console.log('🔄 Converted SRV connection string to direct connection format');
    }

    // Parse URI to force port 27017 and directConnection
    try {
      const uriObj = new URL(uri);
      if (!uriObj.port) {
        uriObj.host = `${uriObj.hostname}:27017`;
      }
      uriObj.searchParams.set('directConnection', 'true');
      uri = uriObj.toString();
      console.log('🔄 Formatted URI to use port 27017 and directConnection');
    } catch (e) {
      console.error('⚠️ Could not parse MONGODB_URI to append port/directConnection parameters.');
    }

    // Set up connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connection event: connected');
    });

    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection event error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB connection event: disconnected');
    });

    console.log('⏳ Attempting primary connection to MongoDB...');
    
    try {
      // Primary attempt without explicit TLS options (relying on connection string defaults)
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000
      });
      console.log(`✅ MongoDB Connected successfully to host: ${conn.connection.host}`);
    } catch (initialError) {
      console.error(`⚠️ Primary connection failed: ${initialError.message}`);
      console.log('⏳ Attempting SSL fallback connection...');
      
      // Fallback attempt with explicit TLS and invalid cert allowance
      const fallbackOptions = {
        tls: true,
        tlsAllowInvalidCertificates: true,
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000
      };
      
      const conn = await mongoose.connect(uri, fallbackOptions);
      console.log(`✅ MongoDB Connected successfully via SSL Fallback to host: ${conn.connection.host}`);
    }
  } catch (error) {
    console.error(`❌ All MongoDB connection attempts failed:`);
    console.error(`Message: ${error.message}`);
    if (error.code) console.error(`Code: ${error.code}`);
    console.error(`Stack: ${error.stack}`);
    process.exit(1);
  }
};

module.exports = connectDB;
