import request from '@/utils/request'

export function startTraining(data) {
  return request({
    url: '/training/start',
    method: 'post',
    data
  })
}

export function endTraining(sessionId) {
  return request({
    url: `/training/end/${sessionId}`,
    method: 'post'
  })
}

export function getTrainingSessions(params) {
  return request({
    url: '/training/sessions',
    method: 'get',
    params
  })
}

export function getRecentSessions(params) {
  return request({
    url: '/training/recent',
    method: 'get',
    params
  })
}

export function getTrainingStats(userId) {
  return request({
    url: `/training/stats/${userId}`,
    method: 'get'
  })
}

export function getSessionDetail(id) {
  return request({
    url: `/training/session/${id}`,
    method: 'get'
  })
}

export function getSessionAnalysis(sessionId) {
  return request({
    url: `/training/analysis/${sessionId}`,
    method: 'get'
  })
}

export function getOnlineCount() {
  return request({
    url: '/training/online/count',
    method: 'get'
  })
}
