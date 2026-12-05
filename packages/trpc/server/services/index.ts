import UserService from "@repo/services/user";
import FormService from "@repo/services/forms";
import FormFieldService from "@repo/services/form-field";
import FormSubmissionService from "@repo/services/form-submission";
import SupportService from "@repo/services/support";
import FeatureService from "@repo/services/features";

export const userService = new UserService();
export const formService = new FormService();
export const formFieldService = new FormFieldService();
export const formSubmissionService = new FormSubmissionService();
export const supportService = new SupportService();
export const featureService = new FeatureService();
