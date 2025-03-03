const express = require("express");
const router = express.Router({ mergeParams: true });
const userController = require("../controllers/userController");
const { requireLogin } = require("../controllers/auth");
const { upload, parseJson, deleteTempFiles } = require("../controllers/tempFiles");

router
  .route("/")
  .post(upload.single("pfp"), parseJson, async (req, res) => {
    await userController.createUser(req, res);
    await deleteTempFiles(req, res);
  });

router.use("/:id/videos", require("./videos"));

router
  .route("/:id")
  .get(userController.getUser)
  .put(
    requireLogin,
    upload.single("pfp"),
    parseJson,
    async (req, res) => {
      await userController.updateUser(req, res);
      await deleteTempFiles(req, res);
    }
  )
  .patch(
    requireLogin,
    upload.single("pfp"),
    parseJson,
    async (req, res) => {
      await userController.updateUser(req, res);
      await deleteTempFiles(req, res);
    }
  )
  .delete(requireLogin, userController.removeUser);

module.exports = router;
