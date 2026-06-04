import request from '@/utils/request'

export function getCategories() {
  return request({
    url: '/exercise/categories',
    method: 'get'
  })
}

export function getExerciseList(params) {
  return request({
    url: '/exercise/list',
    method: 'get',
    params
  })
}

export function getExerciseDetail(id) {
  return request({
    url: `/exercise/${id}`,
    method: 'get'
  })
}

export function addExercise(data) {
  return request({
    url: '/exercise',
    method: 'post',
    data
  })
}

export function updateExercise(data) {
  return request({
    url: '/exercise',
    method: 'put',
    data
  })
}

export function deleteExercise(id) {
  return request({
    url: `/exercise/${id}`,
    method: 'delete'
  })
}
