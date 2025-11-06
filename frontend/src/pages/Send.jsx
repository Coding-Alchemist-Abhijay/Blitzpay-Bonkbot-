import { useState } from 'react'
import './auth.css'
import {Transaction, Connection, PublicKey, SystemProgram, LAMPORTS_PER_SOL} from "@solana/web3.js"
import axios from 'axios';

const connection  = new Connection("https://solana-devnet.g.alchemy.com/v2/aHK7H8JVLHAYaUHj5FNyG");
const fromPubkey = new PublicKey("HBC3seWbGEmfVDjoSwbetjDtNsViBTCTUn812i5A8bky")

function Send() {
  const [formData, setFormData] = useState({
    address: '',
    amount: ''
  })
  const [loading, setLoading] = useState(false)
  const [transactionResult, setTransactionResult] = useState(null)

  const { address, amount } = formData

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const to = document.getElementById("address").value;
    const amount = document.getElementById("amount").value;

    try {
      // Check balance before creating transaction
      const balance = await connection.getBalance(fromPubkey);
      const balanceInSol = balance / LAMPORTS_PER_SOL;
      const requiredAmount = parseFloat(amount) + 0.000005; // Add fee buffer

      if (balanceInSol < requiredAmount) {
        setTransactionResult({
          error: `Insufficient balance. You have ${balanceInSol.toFixed(4)} SOL but need ${requiredAmount.toFixed(4)} SOL (including fees).`,
          success: false,
          type: 'insufficient_balance'
        })
        setLoading(false);
        return;
      }

      const transaction = new Transaction();
      transaction.add(
        SystemProgram.transfer({
          fromPubkey : fromPubkey,
          toPubkey : to,
          lamports : amount * LAMPORTS_PER_SOL,
        })
      )

      const {blockhash} = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash
      transaction.feePayer = fromPubkey

      // convert the transaction to a bunch of bytes either to buffer or Uint8Array
      const serializedTx = transaction.serialize({
        requireAllSignatures: false,
        verifySignatures: false
      })

      console.log(serializedTx);

      const res = await axios.post("http://localhost:3000/api/auth/txn/sign", {
        message: serializedTx,
        retry : false
      })

      // Set transaction result with signature
      setTransactionResult({
        signature: res.data.message,
        success: true
      })
    } catch (error) {
      console.error('Transaction failed:', error)
      setTransactionResult({
        error: error.response?.data?.message || 'Transaction failed',
        success: false,
        type: error.response?.status === 400 ? 'insufficient_balance' : 'general_error'
      })
    }

    setLoading(false);
  }

  const closeModal = () => {
    setTransactionResult(null)
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Send SOL</h2>
            <p>Transfer Solana instantly and securely</p>
          </div>

          <form onSubmit={onSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="address">Recipient Address</label>
              <input
                type="text"
                id="address"
                name="address"
                value={address}
                onChange={onChange}
                placeholder="Enter Solana address"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount (SOL)</label>
              <input
                type="number"
                id="amount"
                name="amount"
                value={amount}
                onChange={onChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Sending...' : 'Send SOL'}
            </button>
          </form>
        </div>
      </div>

      {/* Transaction Success Modal */}
      {transactionResult && transactionResult.success && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="success-icon">✓</div>
              <h3>Transaction Successful!</h3>
              <p>Your SOL transfer has been completed successfully.</p>
            </div>

            <div className="modal-body">
              <div className="signature-section">
                <label>Transaction Signature:</label>
                <div className="signature-box">
                  <code>{transactionResult.signature}</code>
                  <button
                    className="copy-btn"
                    onClick={() => navigator.clipboard.writeText(transactionResult.signature)}
                    title="Copy to clipboard"
                  >
                    📋
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="modal-close-btn" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Insufficient Balance Modal */}
      {transactionResult && !transactionResult.success && transactionResult.type === 'insufficient_balance' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content balance-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="balance-icon">⚠️</div>
              <h3>Insufficient Balance</h3>
              <p>You don't have enough SOL to complete this transaction.</p>
            </div>

            <div className="modal-body">
              <div className="balance-details">
                <div className="balance-info">
                  <span className="balance-label">Error Details:</span>
                  <p className="balance-text">{transactionResult.error}</p>
                </div>
                <div className="balance-suggestion">
                  <span className="balance-label">💡 Suggestion:</span>
                  <p className="balance-text">Please reduce the amount or add more SOL to your wallet.</p>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="modal-close-btn balance-btn" onClick={closeModal}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Error Modal */}
      {transactionResult && !transactionResult.success && transactionResult.type !== 'insufficient_balance' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content error-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="error-icon">✕</div>
              <h3>Transaction Failed</h3>
              <p>{transactionResult.error}</p>
            </div>

            <div className="modal-footer">
              <button className="modal-close-btn error-btn" onClick={closeModal}>
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="background-effects">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
      </div>
    </div>
  )
}

export default Send
