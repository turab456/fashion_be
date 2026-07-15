import mongoose from 'mongoose';
import { Campaign } from './src/modules/marketing/models/Campaign.js';
import dotenv from 'dotenv';

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    const campaigns = await Campaign.find({});
    console.log(JSON.stringify(campaigns, null, 2));
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
