import { channelSubscribers, SubscribedChannels, subscriptionToggle } from "../controller/subscription.controller.js";
import { VerifyJWT } from "../middlewares/auth.middleware.js";
import { Router } from "express";

const subscriptionRouter = Router()

subscriptionRouter.route("/toggle/subscription/:username").post(VerifyJWT,subscriptionToggle)
subscriptionRouter.route("/channel/subscriptions/:username").get(channelSubscribers)
subscriptionRouter.route("/channel/subscribedto/:username").get(SubscribedChannels)

export default subscriptionRouter