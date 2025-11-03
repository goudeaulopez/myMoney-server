import "./models/Transaction.js"
import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import 'dotenv/config'
import { clerkMiddleware, getAuth, requireAuth, clerkClient} from '@clerk/express'
import transactionRouter from "./routes/transactionRoutes.js"

const app = express()
app.use(bodyParser.json())
app.use(clerkMiddleware())
app.use(transactionRouter);

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  throw new Error(
    `MongoURI was not supplied.  Make sure you watch the video on setting up Mongo DB!`
  );
}

mongoose.set("strictQuery", true);

mongoose.connect(mongoUri);
mongoose.connection.on("connected", () => {
  console.log("Connected to mongo instance");
});
mongoose.connection.on("error", (err) => {
  console.error("Error connecting to mongo", err);
});

app.get('/', requireAuth(), async (req,res)=>{
  try {
    const { userId, sessionId } = getAuth(req)
    if (!userId) return res.status(401).json({ error: 'Unauthorized: no userId' })
    const user = await clerkClient.users.getUser(userId)
    const email = user.emailAddresses?.[0]?.emailAddress || 'No email found'
    res.send({ email,userId})
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})


app.listen(3000, () => {
  console.log("Listening on port 3000");
});
