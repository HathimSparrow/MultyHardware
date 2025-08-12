import React, { useState } from 'react';
import axios from 'axios';


const RegisterForm = () => {
  const [step, setStep] = useState(1); // 1=register, 2=verify code
  const [formData, setFormData] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [verificationCode, setVerificationCode] = useState('');
  const [userId, setUserId] = useState(null);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async () => {
    setMessage('');
    try {
      const res = await axios.post('/api/register', formData);
      setUserId(res.data.user_id);
      setStep(2);
      setMessage('Verification code sent to your email.');
    } catch (err) {
  console.error("Registration error:", err.response?.data); // ← see full error
  setMessage(err.response?.data?.message || 'Registration failed');
}

  };

  const handleVerify = async () => {
    setMessage('');
    try {
      await axios.post('/api/verify-email', { user_id: userId, verification_code: verificationCode });
      setMessage('Email verified successfully! You can now login.');
      // optionally redirect to login or homepage
    } catch (err) {
      setMessage(err.response?.data?.message || 'Verification failed');
    }
  };

  

  if (step === 1) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Register</h2>
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full mb-4 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="password"
          name="password_confirmation"
          placeholder="Confirm Password"
          value={formData.password_confirmation}
          onChange={handleChange}
          className="w-full mb-6 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={handleRegister}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Register
        </button>
        {message && (
          <p className={`mt-4 text-center ${message.toLowerCase().includes('failed') ? 'text-red-600' : 'text-green-600'}`}>
            {message}
          </p>
        )}
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Verify Email</h2>
        <p className="mb-4 text-center text-gray-600">Enter the 6-digit verification code sent to your email.</p>
        <input
          type="text"
          placeholder="6-digit code"
          value={verificationCode}
          onChange={(e) => setVerificationCode(e.target.value)}
          className="w-full mb-6 px-4 py-2 border rounded text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          onClick={handleVerify}
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
        >
          Verify Email
        </button>
        {message && (
          <p className={`mt-4 text-center ${message.toLowerCase().includes('failed') ? 'text-red-600' : 'text-green-600'}`}>
            {message}
          </p>
        )}
      </div>
    );
  }
};

export default RegisterForm;
