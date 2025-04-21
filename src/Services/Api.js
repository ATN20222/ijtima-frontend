import axios from "axios";
import axiosInstance, { deleteToken, setToken } from "./AxiosApi";

const baseURL = "https://caiman-trusting-quickly.ngrok-free.app/api";

const axiosReg = axios.create({
  baseURL: baseURL,
});

const AuthService = {
  Login: async (email, password) => {
    try {
      const data = {
        email: email,
        password: password,
      }
      const response = await axiosReg.post(`/auth/login`, data);
      setToken(response.data.token);
      return response.data;
    } catch (error) {
      console.log(error);
      throw new Error(error.response.data.message);
      //throw new Error(error.response.data.message);
    }
  },
  Logout: async () => {
    try {
      const response = await axiosInstance.post(`/auth/logout`);
      deleteToken();
      localStorage.clear();
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
      //throw new Error('Failed to logout');
    }
  },
  Me: async () => {
    try {
      const response = await axiosInstance.post(`/auth/me`);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
      //throw new Error('Failed to logout');
    }
  },
  RequestPasswordReset: async (email) => {
    try {
      const formData = new FormData();
      formData.append("email", email);
      const response = await axiosInstance.post(
        `/auth/password/forget`,
        formData
      );
      deleteToken();
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
      //throw new Error('Failed to send email');
    }
  },
  ResetPassword: async (token, email, password, password_confirmation) => {
    try {
      const response = await axiosInstance.post(`/auth/password/reset`, null, {
        params: {
          token: token,
          email: email,
          password: password,
          password_confirmation: password_confirmation,
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
      //throw new Error('Failed to reset password');
    }
  },
  VerifyOTP: async (otp, email) => {
    try {
      const formData = new FormData();
      formData.append("otp", otp);
      formData.append("email", email);
      const response = await axiosInstance.post(`/auth/otp/check`, formData);

      return response.data;
    } catch (error) {
      console.log(error);
      throw new Error(error.response.data.message);
      //throw new Error(error.response.data.message);
    }
  },
  RegisterApi: async (
    name,
    email,
    phone,
    city,
    country,
    address,
    branches_number,
    classes_number,
    kids_number,
    employees_number,
    start_fees,
    about,
    provided_services,
    media
  ) => {
    try {
      console.log(
        name,
        email,
        phone,
        city,
        country,
        address,
        branches_number,
        classes_number,
        kids_number,
        employees_number,
        start_fees,
        about,
        provided_services,
        media
      );
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("city", city);
      formData.append("country", country);
      formData.append("province", country);
      formData.append("address", address);
      formData.append("branches_number", branches_number);
      formData.append("classes_number", classes_number);
      formData.append("children_number", kids_number);
      formData.append("employees_number", employees_number);
      formData.append("start_fees", start_fees);
      formData.append("about", about);
      formData.append("services", provided_services);
      formData.append("media", media);

      const response = await axiosReg.post(
        `https://dashboard.infancia.app/api/nurseries-create`,
        formData
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
      //throw new Error('Failed to register');
    }
  },
  AuthRole: async () => {
    try {
      const response = await axiosInstance.post(`auth/permissions`);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
      //throw new Error('Failed to get roles');
    }
  },
};
const MeetingService = {
  CreateMeeting: async (meetingData) => {
    try {
      const formData = new FormData();
      formData.append("title", meetingData.title);
      
      const response = await axiosInstance.post(`/meetings`, formData);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  },
  GetAllMeetings: async () => {
    try {
      const response = await axiosInstance.get(`/meetings`);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  },
  GetMeetingById: async (meetingId) => {
    try {
      const response = await axiosInstance.get(`/meetings/${meetingId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  },
  JoinMeeting: async (meetingId) => {
    try {
      const response = await axiosInstance.post(`/meetings/join/${meetingId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  },
  UploadMeeting: async (meetingId , audioBlob) => {
    const formData = new FormData();
    formData.append("file", audioBlob, `meeting_${meetingId}_audio.webm`);
    formData.append("meetingId",meetingId)
    try {
     const response = await axiosInstance.post(`/meetings/uploadasync`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  },
  EndMeeting: async (meetingId) => {
    try {
      const response = await axiosInstance.post(`/meetings/end/${meetingId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  },
  GetMeetingsDataList: async () => {
    try {
      const response = await axiosInstance.post(`/meetings/MeetingData`);
      console.log(response);
      return response.data;
    } catch (error) {
      throw new Error(error.response.data.message);
    }
  }
  
};


export {
  AuthService,
  MeetingService
};