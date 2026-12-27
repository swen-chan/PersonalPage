// Never send preview or fork traffic to the production database.
window.SWEN_ANALYTICS = location.origin === "https://swenchan.me"
  ? { api: "https://aicamp1-d6g1f3rcgd07aff06-1450652232.ap-shanghai.app.tcloudbase.com/api/swen-stats", auth: "bearer" }
  : { api: "" };
