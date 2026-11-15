import { commentLikeToggle, 
         getLikedVideos, 
         tweetLikeToggle, 
         videoLikeToggle 
} from "../controller/like.controller.js";
import { VerifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const likeRouter = Router()

likeRouter.route("/like-video/:videoId").post(VerifyJWT,videoLikeToggle)
likeRouter.route("/like-comment/:commentId").post(VerifyJWT,commentLikeToggle)
likeRouter.route("/like-tweet/:tweetId").post(VerifyJWT,tweetLikeToggle)
likeRouter.route("/liked-videos").get(VerifyJWT,getLikedVideos)

export default likeRouter