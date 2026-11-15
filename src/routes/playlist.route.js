import { addVideoToPlaylist, 
         createPlaylist, 
         deletePlaylist, 
         deleteVideoFromPlaylist, 
         getPlaylistById, 
         getUserPlaylist, 
         updatePlaylist 
} from "../controller/playlist.controller.js";
import { VerifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const playlistRouter = Router()

playlistRouter.route("/create-playlist/:videoId").post(VerifyJWT,createPlaylist)
playlistRouter.route("/user-playlist/:username").get(getUserPlaylist)
playlistRouter.route("/c/:playlistId").get(getPlaylistById).patch(VerifyJWT,updatePlaylist).delete(VerifyJWT,deletePlaylist)
playlistRouter.route("/:videoId/:playlistId").post(VerifyJWT,addVideoToPlaylist).delete(VerifyJWT,deleteVideoFromPlaylist)

export default playlistRouter


