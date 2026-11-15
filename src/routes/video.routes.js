import { Router } from "express";
import upload from "../middlewares/multer.middleware.js";
import { deleteVideo, 
         getAllChannelVideos, 
         getAllVideos, 
         getVideo, 
         togglePublishStatus, 
         updateDetails, 
         videoUpload 
        } from "../controller/video.controller.js";
import guestUser from "../middlewares/optionalAuth.middleware.js";
import { VerifyJWT } from "../middlewares/auth.middleware.js";

const vidoeRouter = Router()

vidoeRouter.route("/upload").post(VerifyJWT,upload.fields([
    {
        name: "video",
        maxCount: 1,
        video_metadata: true,
    },
    {
        name: "thumbnail",
        maxCount: 1
    }
]),videoUpload)

vidoeRouter.route("/c/:videoId").get(guestUser,getVideo)
vidoeRouter.route("/c/:videoId").patch(VerifyJWT, upload.single("thumbnail"), updateDetails)
vidoeRouter.route("/c/:videoId").delete(VerifyJWT,deleteVideo)
vidoeRouter.route("/toggle/publish/:videoId").patch(VerifyJWT,togglePublishStatus)
vidoeRouter.route("/all-videos").get(getAllVideos)
vidoeRouter.route("/channel/videos/:username").get(getAllChannelVideos)

export default vidoeRouter