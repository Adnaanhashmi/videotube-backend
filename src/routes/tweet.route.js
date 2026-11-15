import { createTweet, 
         deleteTweet, 
         getUserTweets, 
         updateTweet 
} from "../controller/tweet.controller.js";
import { VerifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const tweetRouter = Router()

tweetRouter.route("/tweet").post(VerifyJWT,createTweet)
tweetRouter.route("/user-tweet/:username").get(getUserTweets)
tweetRouter.route("/update-tweet/:tweetId").patch(VerifyJWT,updateTweet)
tweetRouter.route("/delete-tweet/:tweetId").delete(VerifyJWT,deleteTweet)

export default tweetRouter